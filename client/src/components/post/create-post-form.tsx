import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { Send, Save, Eye, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const platforms = [
  { id: 'facebook', name: 'Facebook', color: 'bg-blue-600', icon: '📘' },
  { id: 'instagram', name: 'Instagram', color: 'bg-pink-600', icon: '📷' },
  { id: 'twitter', name: 'Twitter', color: 'bg-sky-500', icon: '🐦' },
  { id: 'linkedin', name: 'LinkedIn', color: 'bg-blue-700', icon: '💼' },
  { id: 'tiktok', name: 'TikTok', color: 'bg-black', icon: '🎵' },
];

const postSchema = z.object({
  content: z.string().min(1, "Post content is required").max(2200, "Content too long"),
  platforms: z.array(z.string()).min(1, "Select at least one platform"),
  hashtags: z.string().optional(),
  scheduleType: z.enum(['now', 'later']),
  scheduleDate: z.string().optional(),
  scheduleTime: z.string().optional(),
});

type PostFormData = z.infer<typeof postSchema>;

export default function CreatePostForm() {
  const { toast } = useToast();
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  
  const form = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      content: "",
      platforms: [],
      hashtags: "",
      scheduleType: "now",
      scheduleDate: "",
      scheduleTime: "",
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: PostFormData) => {
      const payload = {
        content: data.content,
        platforms: data.platforms,
        hashtags: data.hashtags ? data.hashtags.split(' ').filter(tag => tag.trim()) : [],
        scheduleTime: data.scheduleType === 'later' && data.scheduleDate && data.scheduleTime
          ? new Date(`${data.scheduleDate}T${data.scheduleTime}`).toISOString()
          : null,
      };
      
      return apiRequest("POST", "/api/posts", payload);
    },
    onSuccess: async (response) => {
      const result = await response.json();
      toast({
        title: "Success",
        description: result.scheduleTime ? "Post scheduled successfully!" : "Post published successfully!",
      });
      form.reset();
      setSelectedPlatforms([]);
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handlePlatformToggle = (platformId: string) => {
    const updated = selectedPlatforms.includes(platformId)
      ? selectedPlatforms.filter(p => p !== platformId)
      : [...selectedPlatforms, platformId];
    
    setSelectedPlatforms(updated);
    form.setValue('platforms', updated);
  };

  const onSubmit = (data: PostFormData) => {
    createPostMutation.mutate(data);
  };

  const characterCount = form.watch('content').length;
  const maxCharacters = 2200;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Send className="w-5 h-5" />
          Create New Post
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Post Content */}
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Post Content</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="What's happening?"
                      rows={4}
                      className="resize-none"
                    />
                  </FormControl>
                  <div className="flex justify-between items-center text-sm">
                    <span className={cn(
                      "text-muted-foreground",
                      characterCount > maxCharacters && "text-destructive"
                    )}>
                      {characterCount}/{maxCharacters} characters
                    </span>
                    <Button type="button" variant="ghost" size="sm">
                      <Sparkles className="w-4 h-4 mr-1" />
                      AI Suggestions
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Platform Selection */}
            <FormField
              control={form.control}
              name="platforms"
              render={() => (
                <FormItem>
                  <FormLabel>Select Platforms</FormLabel>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {platforms.map((platform) => (
                      <button
                        key={platform.id}
                        type="button"
                        onClick={() => handlePlatformToggle(platform.id)}
                        className={cn(
                          "flex items-center justify-center p-3 rounded-lg border-2 transition-all",
                          selectedPlatforms.includes(platform.id)
                            ? `${platform.color} text-white border-transparent`
                            : "bg-background text-foreground border-border hover:border-primary/50"
                        )}
                      >
                        <span className="mr-2">{platform.icon}</span>
                        <span className="text-sm font-medium">{platform.name}</span>
                      </button>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Hashtags */}
            <FormField
              control={form.control}
              name="hashtags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hashtags (space-separated)</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="#socialmedia #contentmarketing #automation"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Schedule Options */}
            <FormField
              control={form.control}
              name="scheduleType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Schedule</FormLabel>
                  <FormControl>
                    <RadioGroup
                      value={field.value}
                      onValueChange={field.onChange}
                      className="flex items-center space-x-6"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="now" id="now" />
                        <Label htmlFor="now">Post Now</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="later" id="later" />
                        <Label htmlFor="later">Schedule</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {form.watch('scheduleType') === 'later' && (
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="scheduleDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="scheduleTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between">
              <Button type="button" variant="ghost">
                <Save className="w-4 h-4 mr-2" />
                Save Draft
              </Button>
              <div className="flex items-center space-x-3">
                <Button type="button" variant="outline">
                  <Eye className="w-4 h-4 mr-2" />
                  Preview
                </Button>
                <Button 
                  type="submit" 
                  className="gradient-bg hover:opacity-90 transition-opacity"
                  disabled={createPostMutation.isPending}
                >
                  {createPostMutation.isPending ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  {form.watch('scheduleType') === 'later' ? 'Schedule Post' : 'Publish'}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
